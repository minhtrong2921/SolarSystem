// Hồ cá: các ao nhỏ trong bản đồ OpenStreetMap được dựng thành hồ cảnh có bờ đá, lá súng, thủy trúc và cá koi (textures/pond.bin, dựng bằng Blender).
// Chỗ đặt và hình dáng ao theo bản đồ; bờ đá, cây và cá là mô phỏng.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
import { loadRiver, partMat } from './river.js';
const LITE = matchMedia('(pointer:coarse)').matches, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const loadPond = () => loadRiver('pond');
const UP = .14, DIG = .95;      // mặt nước cao hơn đất quanh hồ, đáy sâu thêm (m)
/* Tách ao nhỏ ra khỏi danh sách mặt nước W. depth(x, z): cách bờ bao xa, dương là ở trong hồ */
export function planPonds(W) {
  const L = [], rest = []; for (const w of W) {
    let A = 0; const p0 = w.filter((q, i) => !i || Math.hypot(q[0] - w[i - 1][0], q[1] - w[i - 1][1]) > .1); if (Math.hypot(p0[0][0] - p0.at(-1)[0], p0[0][1] - p0.at(-1)[1]) < .1) p0.pop(); p0.forEach((q, i) => { const n = p0[(i + 1) % p0.length]; A += q[0] * n[1] - n[0] * q[1]; }); const area = Math.abs(A / 2), c = p0.reduce((s, q) => [s[0] + q[0] / p0.length, s[1] + q[1] / p0.length], [0, 0]);
    if (area > 600 || p0.length > 12 || p0.length < 3 || Math.hypot(...c) > 1950) { rest.push(w); continue; } if (A < 0) p0.reverse();
    let p = p0; for (let k = 0; k < 3; k++) p = p.flatMap((q, i) => { const n = p[(i + 1) % p.length]; return [[q[0] * .75 + n[0] * .25, q[1] * .75 + n[1] * .25], [q[0] * .25 + n[0] * .75, q[1] * .25 + n[1] * .75]]; });      // bo tròn góc
    const X = p.map(q => q[0]), Z = p.map(q => q[1]); L.push({ p, c, area, b: [Math.min(...X) - 6, Math.max(...X) + 6, Math.min(...Z) - 6, Math.max(...Z) + 6] });
  }
  const depth = (o, x, z) => { let d = 1e9, s = false; const p = o.p; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[j], b = p[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))), e = (x - a[0] - t * dx) ** 2 + (z - a[1] - t * dz) ** 2; if (e < d) d = e; if ((a[1] > z) !== (b[1] > z) && x < dx * (z - a[1]) / dz + a[0]) s = !s; } return Math.sqrt(d) * (s ? 1 : -1); };
  const find = (x, z) => { for (const o of L) if (x > o.b[0] && x < o.b[1] && z > o.b[2] && z < o.b[3]) return o; return null; }, at = (x, z) => { const o = find(x, z); return o ? depth(o, x, z) : -9; };
  // độ cao mặt đất: san phẳng quanh hồ, khoét dần vào lòng hồ. f là mặt đất chưa có hồ
  const ground = (x, z, f) => { const o = find(x, z), h = f(x, z); if (!o) return h; const d = depth(o, x, z); if (d < -6) return h; o.y = f(...o.c); return h + (o.y - h) * sm(-5.5, -1, d) - DIG * sm(.4, 2.5, d); };
  return { L, W: rest, depth, at, ground };
}
export function makePond(K, C, patch, airU, U, SK, hsh) {
  const g = new THREE.Group(), { L, depth } = C.pond, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), X = new THREE.Vector3(), S = new THREE.Vector3(), bin = [], mat = partMat(patch, SK);
  // cá: uốn thân khi bơi, đuôi vẫy mạnh hơn đầu
  const fm = partMat(patch, SK); { const f = fm.onBeforeCompile; fm.onBeforeCompile = s => { f(s); s.vertexShader = 'attribute vec2 sw;\n' + s.vertexShader.replace('#include <project_vertex>', `{float u=position.x/32000.;transformed.z+=sin(u*3.4+sw.x)*sw.y*(.12+.88*smoothstep(.45,-1.,u))*32000.;}\n#include <project_vertex>`); }; fm.customProgramCacheKey = () => 'koi'; }
  // đá: vân sần và rêu bám mặt trên, tính theo từng điểm ảnh
  const rm = partMat(patch, SK); { const f = rm.onBeforeCompile; rm.onBeforeCompile = s => { f(s); s.fragmentShader = 'uniform sampler2D gt;float gn(vec2 p){vec2 i=floor(p),f=p-i;return texture2D(gt,(mod(i,256.)+f*f*(3.-2.*f)+.5)/256.).r;}float g3(vec3 p){p=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6)*p;return (gn(p.xz+p.y*.7)+gn(p.xy*1.1+7.)+gn(p.zy*1.05+19.))/3.;}\n' + s.fragmentShader.replace('if(fl>.5&&fl<7.5){', `{float a=g3(wp*5.),b=g3(wp*17.),e=g3(wp*60.),up=inverseTransformDirection(normal,viewMatrix).y;diffuseColor.rgb*=.5+.45*a+.4*b+.35*e;float ms=smoothstep(.5,.66,g3(wp*3.1)*.62+b*.3+up*.12)*smoothstep(-.1,.6,up);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.125,.035)*(.5+e),ms*.8);}\nif(fl>.5&&fl<7.5){`); }; rm.customProgramCacheKey = () => 'rock'; }
  /* ----- mặt nước: thấy đáy và cá ở chỗ nông, càng nhìn xiên càng soi trời ----- */
  const wm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { ...airU, ...U, ...C.SH, ...SK }, defines: { HL: C.HL.toFixed(1) },
    vertexShader: 'attribute float dp;varying vec3 wp;varying float vd;void main(){vd=dp;wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}',
    fragmentShader: `uniform sampler2D shm,hm;uniform float shk;varying vec3 wp;varying float vd;uniform sampler2D gt;uniform vec3 fc,pc,Z,H,L,S;uniform float fk,t,day,night,k;
    float n(vec2 p){vec2 i=floor(p),f=p-i;return texture2D(gt,(mod(i,256.)+f*f*(3.-2.*f)+.5)/256.).r;}
    float w(vec2 p){return .5*n(p*1.1+t*.25)+.32*n(p*2.7-vec2(t*.4,t*.22))+.14*n(p*6.1+vec2(t*.5,-t*.6));}
    void main(){vec3 v=wp-cameraPosition;float d=length(v);v/=d;float e=.05+d*.004,a=w(wp.xz);vec2 g=vec2(w(wp.xz+vec2(e,0.))-a,w(wp.xz+vec2(0.,e))-a)/e*.05/(1.+d*.03);
    vec3 m=normalize(vec3(-g.x,1.,-g.y)),r=reflect(v,m);r.y=abs(r.y);float fr=min(.02+.98*pow(1.-max(dot(-v,m),0.),5.),.85);
    vec2 q=wp.xz/4096.+.5;float sun=mix(1.,smoothstep(-2.5,2.5,wp.y+1.8-texture2D(shm,q).r),shk),dd=.14+${DIG.toFixed(2)}*smoothstep(.4,2.5,vd),ab=1.-exp(-dd*.55/max(.35,-v.y));
    vec3 sk=mix(Z,H,exp(-r.y*4.5))*day*k+.012+mix(vec3(.06,.074,.135),vec3(.094,.132,.236),exp(-r.y*3.))*night*k;sk*=mix(1.,.45+.55*smoothstep(.02,.3,r.y+g.x*.6),.7);
    vec3 deep=vec3(.12,.21,.15)*(day*k*.9+.03);vec3 o=deep*ab*(1.-fr)+sk*fr+S*pow(max(dot(r,L),0.),700.)*1.6*k*sun;float al=1.-(1.-ab)*(1.-fr);gl_FragColor=vec4(mix(o,fc*al,1.-exp(-d*fk)),al);}` });
  const line = (p, step) => { const o = []; let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (; s < l; s += step) o.push([a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l, (b[0] - a[0]) / l, (b[1] - a[1]) / l]); s -= l; } return o; };      // điểm cách đều dọc bờ; (tx, tz) là hướng dọc bờ, (tz, -tx) hướng ra ngoài
  const mesh = (geo, m) => { const q = new THREE.Mesh(geo, m); bin.push(q); return q; };
  for (const [i, o] of L.entries()) {
    C.H(...o.c); o.y ??= 0; o.wy = o.y + UP; o.g = new THREE.Group(); g.add(o.g); o.r = Math.hypot(o.b[1] - o.b[0], o.b[3] - o.b[2]) / 2 - 6;
    { const n = o.p.length, P = [], D = [], ix = [], F = [1.012, .9, .75, .55, .3, 0]; for (const f of F) for (const q of o.p) { const x = o.c[0] + (q[0] - o.c[0]) * f, z = o.c[1] + (q[1] - o.c[1]) * f; P.push(x, o.wy, z); D.push(depth(o, x, z)); } for (let a = 0; a < F.length - 1; a++) for (let b = 0; b < n; b++) { const c = (b + 1) % n, u = a * n + b, v = a * n + c; ix.push(u, u + n, v, v, u + n, v + n); }
      const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('dp', new THREE.Float32BufferAttribute(D, 1)); q.setIndex(ix); wm.side = THREE.DoubleSide; const w = mesh(q, wm); w.renderOrder = 3; g.add(w); }
    // gờ vữa giữ nước, nằm dưới hàng đá
    { const l = line(o.p, .5), P = [], N = [], cc = [], ao = [], ix = [], pr = [[-.3, -.5, -1, 0], [-.24, .19, -.7, .7], [.2, .19, .7, .7], [.3, -.12, 1, 0]]; for (const [x, z, tx, tz] of l) for (const [a, h, nn, ny] of pr) { P.push(x + tz * a, o.y + h, z - tx * a); N.push(tz * nn, ny, -tx * nn); cc.push(104 / 255, 99 / 255, 90 / 255, 0); ao.push(h < 0 ? .5 : .85); } const n = l.length; for (let a = 0; a < n; a++) for (let k = 0; k < 3; k++) { const u = a * 4 + k, v = (a + 1) % n * 4 + k; ix.push(u, v, u + 1, v, v + 1, u + 1); }
      const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); q.setAttribute('cc', new THREE.Float32BufferAttribute(cc, 4)); q.setAttribute('ao', new THREE.Float32BufferAttribute(ao, 1)); q.setIndex(ix); const w = mesh(q, rm); w.receiveShadow = true; g.add(w); }
    o.i = i; o.fish = null;
  }
  const inst = (o, k, l, cast) => { if (!l.length) return; const m = new THREE.InstancedMesh(K[k].g, k.startsWith('rock') ? rm : mat, l.length), s = K[k].s; l.forEach(([x, y, z, ry, a, b = a, rx = 0], j) => m.setMatrixAt(j, M.compose(X.set(x, y, z), Q.setFromEuler(E.set(rx, ry, 0, 'YXZ')), S.set(a * s, b * s, a * s)))); m.frustumCulled = false; m.castShadow = cast; m.receiveShadow = true; o.g.add(m); bin.push(m); };
  // đá, lá súng, thủy trúc và cá của một hồ: chỉ dựng khi người chơi tới gần
  const fill = o => {
    const h = (a, b) => hsh(a, b + o.i * 40, 410), R = [[], [], [], []], pl = [[], []], rd = []; let j = 0;
    for (let s = line(o.p, .1), i = 0; i < s.length; j++) { const q = s[i], k = Math.floor(h(j, 1) * 4), a = .95 + .5 * h(j, 2), w = [.4, .35, .46, .29][k] * a, e = (h(j, 3) - .45) * .14; R[k].push([q[0] + q[3] * e, o.y + .12 + .05 * h(j, 4), q[1] - q[2] * e, -Math.atan2(q[3], q[2]) + (h(j, 5) - .5) * .5 + (h(j, 6) > .5 ? Math.PI : 0), a, a * (.9 + .35 * h(j, 7)), (h(j, 8) - .5) * .2]); if (h(j, 9) > .72) { const u = .55 + .25 * h(j, 10), t = .5 + .2 * h(j, 11); R[(k + 1) % 4].push([q[0] + q[3] * u, o.y + .03, q[1] - q[2] * u, h(j, 12) * 6.28, t, t]); } i += Math.max(3, Math.round(w * 17)); }
    R.forEach((l, k) => inst(o, 'rock' + k, l, true));
    // cụm lá súng dạt về một phía, thủy trúc mọc vài khóm sát bờ
    const n = Math.min(12, 2 + o.area / 22 | 0), a0 = h(0, 20) * 6.28; for (let k = 0, c = 0; k < 90 && c < n; k++) { const x = o.b[0] + (o.b[1] - o.b[0]) * h(k, 21), z = o.b[2] + (o.b[3] - o.b[2]) * h(k, 22), side = Math.cos(Math.atan2(z - o.c[1], x - o.c[0]) - a0); if (depth(o, x, z) < 1.25 || side < .1 || pl.flat().some(p => Math.hypot(p[0] - x, p[2] - z) < 1.35)) continue; pl[c++ % 2].push([x, o.wy + .004, z, h(k, 23) * 6.28, .9 + .5 * h(k, 24), 1]); } pl.forEach((l, k) => inst(o, 'lily' + k, l, false));
    const e = line(o.p, 1); for (let k = 0; k < 2 + o.area / 60; k++) { const f = Math.floor((a0 / 6.28 + .35 * h(k, 25) + (k % 3 ? .5 : 0)) % 1 * e.length), q = e[f]; for (const u of [-.35, .3]) rd.push([q[0] - q[3] * .62 + q[2] * u, o.y, q[1] + q[2] * .62 + q[3] * u, h(k, 26) * 6 + u, .8 + .35 * h(k, u > 0 ? 27 : 28)]); } inst(o, 'reed', rd, true);
    const nf = Math.min(LITE ? 14 : 30, 5 + o.area / 10 | 0); o.fish = []; for (let k = 0; k < nf; k++) { let x = o.c[0], z = o.c[1]; for (let t = 0; t < 12; t++) { const u = o.b[0] + (o.b[1] - o.b[0]) * h(k + t * 50, 30), v = o.b[2] + (o.b[3] - o.b[2]) * h(k + t * 50, 31); if (depth(o, u, v) > 1.2) { x = u; z = v; break; } } o.fish.push({ x, z, h: h(k, 32) * 6.28, v: .3, s: .75 + .55 * h(k, 33), k: [0, 0, 1, 1, 2, 3, 3][Math.floor(h(k, 34) * 7)], y: h(k, 35), ph: h(k, 36) * 6, tx: x, tz: z, w: 0, n: k, b: 0 }); }
    o.km = [0, 1, 2, 3].map(k => { const c = o.fish.filter(f => f.k === k).length; if (!c) return null; const G = K['koi' + k].g.clone(), m = new THREE.InstancedMesh(G, fm, c); m.sw = new THREE.InstancedBufferAttribute(new Float32Array(c * 2), 2).setUsage(THREE.DynamicDrawUsage); G.setAttribute('sw', m.sw); m.frustumCulled = false; m.own = true; o.g.add(m); bin.push(m); return m; });
  };
  /* ----- cá bơi: đi tới chỗ ngẫu nhiên, tránh bờ, tránh nhau; người đứng sát bờ thì cá kéo lại gần ----- */
  let last = null; const swim = (o, dt, px, pz) => {
    const near = depth(o, px, pz) > -2.6; const c = [0, 0, 0, 0]; let e = null; if (near) { const l = Math.hypot(o.c[0] - px, o.c[1] - pz) || 1; for (let s = .5; s < l; s += .3) { const x = px + (o.c[0] - px) * s / l, z = pz + (o.c[1] - pz) * s / l; if (depth(o, x, z) > 1.15) { e = [x, z]; break; } } }
    for (const f of o.fish) {
      f.w -= dt; const go = e && f.n % 4 !== 3; if (f.w < 0 || Math.hypot(f.tx - f.x, f.tz - f.z) < .4) { f.w = go ? .8 + Math.random() * 1.6 : 4 + Math.random() * 7; for (let t = 0; t < 8; t++) { const a = Math.random() * 6.28, r = go ? Math.sqrt(Math.random()) * 1.5 : 0, x = go ? e[0] + Math.cos(a) * r : o.b[0] + Math.random() * (o.b[1] - o.b[0]), z = go ? e[1] + Math.sin(a) * r : o.b[2] + Math.random() * (o.b[3] - o.b[2]); if (depth(o, x, z) > .85) { f.tx = x; f.tz = z; break; } } }
      let dx = f.tx - f.x, dz = f.tz - f.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const d = depth(o, f.x, f.z);
      for (const q of o.fish) if (q !== f) { const ux = f.x - q.x, uz = f.z - q.z, r = Math.hypot(ux, uz); if (r < .55 && r > .001) { const k = (.55 - r) * 3 / r; dx += ux * k; dz += uz * k; } }
      if (d < .9) { const k = (.9 - d) * 4, cx = o.c[0] - f.x, cz = o.c[1] - f.z, r = Math.hypot(cx, cz) || 1; dx += cx / r * k; dz += cz / r * k; }
      let a = Math.atan2(dz, dx) - f.h; a = Math.atan2(Math.sin(a), Math.cos(a)); const tr = Math.max(-1.5, Math.min(1.5, a * 1.6)); f.b += (tr - f.b) * Math.min(1, dt * 4); f.h += f.b * dt; const w = (go ? .62 : .3 + .14 * Math.sin(last * .4 + f.n)) * (1 - .45 * Math.min(1, Math.abs(a))); f.v += (w - f.v) * Math.min(1, dt * 1.5);
      const nx = f.x + Math.cos(f.h) * f.v * dt, nz = f.z + Math.sin(f.h) * f.v * dt; if (depth(o, nx, nz) > .5 || depth(o, nx, nz) > d) { f.x = nx; f.z = nz; } f.ph += dt * (2.5 + f.v * 11);
      const want = go ? .07 : .1 + .38 * f.y * sm(1, 2.4, d); f.y1 = (f.y1 ?? want) + (want - (f.y1 ?? want)) * Math.min(1, dt); const m = o.km[f.k], j = c[f.k]++, s = K['koi' + f.k].s * f.s; m.setMatrixAt(j, M.compose(X.set(f.x, o.wy - f.y1 - .06 * f.s, f.z), Q.setFromEuler(E.set(0, -f.h, 0)), S.setScalar(s))); m.sw.setXY(j, f.ph, .05 + .07 * f.v);
    } for (const m of o.km) if (m) { m.instanceMatrix.needsUpdate = true; m.sw.needsUpdate = true; } };
  function step(t, x, z) { const dt = last === null ? 0 : Math.min(.1, Math.max(0, t - last)); last = t; for (const o of L) { const d = Math.hypot(o.c[0] - x, o.c[1] - z) - o.r; o.g.visible = d < 190; if (!o.g.visible) continue; if (!o.fish) fill(o); const sw = d < 45; for (const m of o.km) if (m) m.visible = sw; if (sw) swim(o, dt, x, z); } }
  return { g, L, step, dispose() { for (const m of bin) { if (!m.isInstancedMesh || m.own) m.geometry.dispose(); m.dispose?.(); } wm.dispose(); mat.dispose(); rm.dispose(); fm.dispose(); } };
}
